#include <iostream>
using namespace std;

int main()
{
    int n;
    cout << "N = ";
    cin >> n;

    float numbers[n];

    for (int i = 0; i < n; i++)
    {
        cout << "A[" << i << "] = ";
        cin >> numbers[i];
    }
    cout << "Cac phan tu o vi tri chan:";
	for (int i = 0; i < n; i++)
    {
        if(i%2==0)
        {
        	cout << " " <<numbers[i];
		}
    }
    return 0;
}

