#include <iostream>
#include <string>
#include <sstream>
using namespace std;

int main() {
    string str;
    cout << "Nhap W = ";
    getline(cin,str);
    stringstream ss(str);
    string word;
    cout << "Chuan hoa = ";
//    while(ss>>word)
//    {
//    	while (word[0] == ' ')
//    	{
//    		word.erase(0,1);
//		}
//		while (word[word.length()]-1 == ' ')
//			word.erase(word.length()-1,1);
//		
//    	cout << " " << word;
//	}
	while(str[0] == ' ')
    {
        str.erase(0,1);
    }
    while(str[str.length() - 1] == ' ')
    {
        str.erase(str.length() - 1,1);
    }
    
    int i = 0;
    while(i < str.length())
    {
        if(str[i] == ' ' && str[i+1] == ' ')
        {
            str.erase(i,1);
        }
        else
        {
            i++;
        }
    }
    cout << str;
    return 0;
}

